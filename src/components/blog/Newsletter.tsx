import SubscriptionForm from "@/components/SubscriptionForm";

export default function Newsletter() {
  return (
    <section className="border-t border-rule py-10">
      <h2 className="heading">New posts by email</h2>
      <p className="mt-2 mb-5 text-muted">
        A monthly digest of engineering notes and lessons from production.
      </p>
      <SubscriptionForm type="blog" className="max-w-md" />
    </section>
  );
}
