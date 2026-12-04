import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const Q1 = '11111111-1111-4111-8111-111111111111';
const Q2 = '22222222-2222-4222-8222-222222222222';
const state = {
    claimed: { id: 'int-1' } as { id: string } | null,
    failQuestionSave: false,
    updates: [] as Array<{ table: string; payload: Record<string, unknown> }>,
};
const evaluateAnswer = vi.fn();

/** Chainable stand-in for the Supabase query builder; every chain method returns itself. */
function builder(table: string) {
    const b: Record<string, unknown> = {};
    let isUpdate = false;
    for (const m of ['select', 'insert', 'eq', 'in', 'not']) b[m] = () => b;
    b.update = (payload: Record<string, unknown>) => {
        isUpdate = true;
        state.updates.push({ table, payload });
        return b;
    };
    b.single = async () => ({
        data: {
            id: 'int-1',
            status: 'in_progress',
            candidate_id: 'cand-1',
            expires_at: new Date(Date.now() + 3600_000).toISOString(),
            jobs: { title: 'Engineer' },
            candidates: { full_name: 'A', extracted_skills: [] },
        },
        error: null,
    });
    b.maybeSingle = async () => ({ data: state.claimed, error: null });
    // Awaiting the builder directly (questions fetch, plain updates) resolves here.
    b.then = (resolve: (v: unknown) => void) =>
        resolve(
            table === 'interview_questions' && isUpdate
                ? { data: null, error: state.failQuestionSave ? { message: 'boom' } : null }
                : table === 'interview_questions'
                ? { data: [{ id: Q1, question_text: 'q', category: 'technical', scoring_rubric: [] }], error: null }
                : { data: null, error: null }
        );
    return b;
}

vi.mock('@/lib/supabase/server', () => ({
    createAdminClient: () => ({ from: (t: string) => builder(t) }),
}));
vi.mock('@/lib/ai/openai', () => ({ evaluateAnswer: (...a: unknown[]) => evaluateAnswer(...a) }));

import { POST, PATCH } from '@/app/api/interviews/[id]/submit/route';

function call(answers: unknown[]) {
    const req = new NextRequest('http://localhost/api/interviews/tok/submit', {
        method: 'POST',
        body: JSON.stringify({ token: 'tok', answers }),
    });
    return POST(req, { params: Promise.resolve({ id: 'tok' }) });
}
const ans = (id: string) => ({ question_id: id, answer: 'text', time_spent_seconds: 5 });

describe('POST /api/interviews/[id]/submit', () => {
    beforeEach(() => {
        state.claimed = { id: 'int-1' };
        state.failQuestionSave = false;
        state.updates = [];
        evaluateAnswer.mockReset().mockResolvedValue({ score: 8, feedback: 'Good.', breakdown: [] });
    });

    it('rejects duplicate question_ids', async () => {
        const res = await call([ans(Q1), ans(Q1)]);
        expect(res.status).toBe(400);
        expect(evaluateAnswer).not.toHaveBeenCalled();
    });

    it('rejects oversized answers and too many answers', async () => {
        expect((await call([{ ...ans(Q1), answer: 'x'.repeat(5001) }])).status).toBe(400);
        const many = Array.from({ length: 21 }, (_, i) => ans(`00000000-0000-4000-8000-${String(i).padStart(12, '0')}`));
        expect((await call(many)).status).toBe(400);
    });

    it('returns 400 when no answer matches a known question', async () => {
        const res = await call([ans(Q2)]);
        expect(res.status).toBe(400);
        expect(evaluateAnswer).not.toHaveBeenCalled();
    });

    it('returns 409 without evaluating when the interview was already claimed', async () => {
        state.claimed = null;
        const res = await call([ans(Q1)]);
        expect(res.status).toBe(409);
        expect(evaluateAnswer).not.toHaveBeenCalled();
    });

    it('scores a valid submission', async () => {
        const res = await call([ans(Q1)]);
        expect(res.status).toBe(200);
        expect((await res.json()).overall_score).toBe(80);
    });

    it('stores a null score and null overall when every evaluation fails', async () => {
        evaluateAnswer.mockRejectedValue(new Error('ai down'));
        const res = await call([ans(Q1)]);
        expect(res.status).toBe(200);
        expect((await res.json()).overall_score).toBeNull();
        const saved = state.updates.find((u) => u.table === 'interview_questions');
        expect(saved?.payload.ai_score).toBeNull();
        const final = state.updates.filter((u) => u.table === 'ai_interviews').pop();
        expect(final?.payload).toMatchObject({ questions_answered: 0, overall_score: null, recommendation: null });
    });

    it('reverts the interview status when saving a question fails', async () => {
        state.failQuestionSave = true;
        const res = await call([ans(Q1)]);
        expect(res.status).toBe(500);
        const last = state.updates.filter((u) => u.table === 'ai_interviews').pop();
        expect(last?.payload).toEqual({ status: 'in_progress' });
    });
});

describe('PATCH /api/interviews/[id]/submit', () => {
    beforeEach(() => {
        state.failQuestionSave = false;
        state.updates = [];
    });

    const patch = (body: Record<string, unknown>) =>
        PATCH(
            new NextRequest('http://localhost/api/interviews/tok/submit', {
                method: 'PATCH',
                body: JSON.stringify({ token: 'tok', question_id: Q1, answer: 'ok', time_spent_seconds: 5, ...body }),
            }),
            { params: Promise.resolve({ id: 'tok' }) }
        );

    it('rejects oversized answers and implausible time spent', async () => {
        expect((await patch({ answer: 'x'.repeat(5001) })).status).toBe(400);
        expect((await patch({ time_spent_seconds: 7201 })).status).toBe(400);
    });

    it('accepts a valid autosave', async () => {
        expect((await patch({})).status).toBe(200);
    });
});
