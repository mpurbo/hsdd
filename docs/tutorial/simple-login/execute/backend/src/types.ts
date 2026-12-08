export type Account = {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly email: string;
  readonly memberSince: string;
};

export type Session = {
  readonly userId: string;
  readonly expiresAt: Date;
};

export type LoginSuccess = {
  readonly token: string;
  readonly tokenType: "Bearer";
  readonly expiresAt: string;
};

export type Profile = Account;

export type ErrorCode = "VALIDATION_FAILED" | "INVALID_CREDENTIALS" | "UNAUTHORIZED";

export type ErrorBody = {
  readonly error: { readonly code: ErrorCode; readonly message: string };
};

export type SignInOutcome =
  | { readonly tag: "session"; readonly token: string; readonly session: Session }
  | { readonly tag: "VALIDATION_FAILED" }
  | { readonly tag: "INVALID_CREDENTIALS" };
