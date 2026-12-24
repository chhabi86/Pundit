import { QuestionManager, type QuestionRow } from "@/components/admin/QuestionManager";
import { requireAdminPage } from "@/lib/admin-guard";
import { sql } from "@/lib/db";

export default async function AdminQuestionsPage() {
  if (!(await requireAdminPage())) return null;
  const rows = await sql<QuestionRow>(
    `select id, name, email, phone, birth_date, birth_time, birth_place, question, status, answer, is_sample, created_at::text
     from questions order by created_at desc`,
  );
  return (
    <div>
      <h1 className="font-serif text-4xl text-indigo">Questions</h1>
      <p className="mt-2 text-muted">Read, answer, and mark questions from visitors. Sample rows can be deleted.</p>
      <div className="mt-6">
        <QuestionManager rows={rows} />
      </div>
    </div>
  );
}
