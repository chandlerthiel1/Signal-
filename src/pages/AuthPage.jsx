import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function AuthPage() {
  const [tab, setTab] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    try {
      if (tab === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) {
          if (signUpError.message?.toLowerCase().includes("already")) {
            setError("an account with this email already exists.");
          } else {
            setError("check your connection and try again.");
          }
          return;
        }
        setInfo("check your email to confirm your account.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError("incorrect email or password.");
          return;
        }
        // AuthContext picks up the session change automatically.
      }
    } catch {
      setError("check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-bg px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="font-serif text-5xl font-extralight lowercase text-text">
            signal
          </h1>
          <p className="font-serif italic text-sm text-text-secondary mt-2">
            know your body.
          </p>
        </div>

        <div className="flex border-b border-border mb-8">
          <button
            type="button"
            onClick={() => {
              setTab("signin");
              setError("");
              setInfo("");
            }}
            className={`flex-1 pb-3 text-sm font-light lowercase transition-colors ${
              tab === "signin"
                ? "text-sand border-b border-sand"
                : "text-text-muted"
            }`}
          >
            sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("signup");
              setError("");
              setInfo("");
            }}
            className={`flex-1 pb-3 text-sm font-light lowercase transition-colors ${
              tab === "signup"
                ? "text-sand border-b border-sand"
                : "text-text-muted"
            }`}
          >
            create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div>
            <input
              type="email"
              required
              placeholder="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border-0 border-b border-border focus:border-sand outline-none py-2 text-sm font-light text-text placeholder:text-text-muted transition-colors"
            />
          </div>
          <div>
            <input
              type="password"
              required
              placeholder="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border-0 border-b border-border focus:border-sand outline-none py-2 text-sm font-light text-text placeholder:text-text-muted transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#F0ECE4] text-black font-light lowercase text-sm py-3 mt-2 disabled:opacity-50 transition-opacity"
          >
            {tab === "signin" ? "sign in" : "create account"}
          </button>

          {error && (
            <p className="text-rose text-xs lowercase text-center -mt-2">
              {error}
            </p>
          )}
          {info && (
            <p className="text-sand text-xs lowercase text-center -mt-2">
              {info}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
