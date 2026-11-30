import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSection } from "@/lib/auth";
import { parseProfile } from "@/lib/profile";
import { ProfileEditor } from "@/components/admin/profile-editor";
import { Card, PageHeader, Skeleton } from "@/components/admin/ui";
import { saveProfile } from "../../profile-actions";

export default function ProfileAdminPage() {
  return (
    <>
      <PageHeader title="الملف التعريفي للشركة (/profile)" />
      <Suspense fallback={<Skeleton h="h-96" />}>
        <Editor />
      </Suspense>
    </>
  );
}

async function Editor() {
  await requireSection("appearance");
  const [row] = await db.select({ value: s.settings.value }).from(s.settings).where(eq(s.settings.key, "profile_content")).limit(1);
  return (
    <Card className="p-5">
      <ProfileEditor initial={parseProfile(row?.value)} action={saveProfile} />
    </Card>
  );
}
