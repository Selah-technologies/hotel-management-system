import { ButtonLink } from "../components/Button";
import PageHeader from "../components/PageHeader";

export default function NotFoundPage() {
  return (
    <div>
      <p aria-hidden="true" className="mb-2 font-display text-7xl font-semibold text-brass">
        404
      </p>
      <PageHeader title="Page not found" description="That address does not exist in the staff app." />
      <ButtonLink to="/dashboard">Go to Dashboard</ButtonLink>
    </div>
  );
}
