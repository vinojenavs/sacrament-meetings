import { handleSignOut } from "@/lib/actions";

export function SignOutButton() {
  return (
    <form action={handleSignOut}>
      <button
        type="submit"
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Sign Out
      </button>
    </form>
  );
}