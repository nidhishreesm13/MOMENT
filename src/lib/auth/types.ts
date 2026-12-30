export type AppRole = "customer" | "vendor" | "admin";

export type UserProfile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
};

export type AuthenticatedSession = {
  userId: string;
  email: string | null;
  profile: UserProfile | null;
  roles: AppRole[];
};
