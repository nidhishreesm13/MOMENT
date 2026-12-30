import { signOutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/Button";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <Button type="submit" variant="outline" className="px-5 py-2 text-xs">
        Sign Out
      </Button>
    </form>
  );
}
