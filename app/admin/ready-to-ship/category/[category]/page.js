import ReadyAdminList from "../../ready-admin-list";

export default async function ReadyAdminCategoryPage({ params, searchParams }) {
  return <ReadyAdminList categoryKey={(await params).category} searchParams={searchParams} />;
}
