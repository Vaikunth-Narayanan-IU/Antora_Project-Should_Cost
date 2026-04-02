import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="glass-panel w-full max-w-xl rounded-[36px] p-10 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">Route not found</p>
        <h1 className="font-heading mt-4 text-5xl">The review path ends here.</h1>
        <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">
          This route is not part of the Antora Should-Cost OS workspace. Return to the dashboard to keep the review cycle moving.
        </p>
        <div className="mt-8 flex justify-center">
          <Button onClick={() => navigate("/dashboard")}>Return to dashboard</Button>
        </div>
      </div>
    </div>
  );
};
