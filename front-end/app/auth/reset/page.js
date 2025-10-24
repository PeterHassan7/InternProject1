"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "react-hot-toast";
import zxcvbn from "zxcvbn";
import styling from "../page.module.css";
import { handleCapsKey } from "../logic";

export default function ResetPage() {
  const [step, setStep] = useState("username");
  const [username, setUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [capslockon, setCapsLockon] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (step === "username") usernameRef.current?.focus();
    else passwordRef.current?.focus();
  }, [step]);

  const handleUsernameSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (!username.trim()) {
      setErrorMessage("Username is required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5057/api/user/check-username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.message || "Username not found");
        return;
      }

      toast.success("Username validated!");
      setTimeout(() => setStep("password"), 1500);
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!newPassword.trim()) {
      setErrorMessage("New password is required");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5057/api/user/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data?.message || "Password reset failed");
        return;
      }

      toast.success("Password reset successfully!");
      setTimeout(() => router.push("/auth"), 2000);
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const strength = zxcvbn(newPassword);

  return (
    <div className={`${styling.page} ${styling.resetPage}`}>
      <main className={styling.main}>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "hsl(var(--background))",
              color: "hsl(var(--foreground))",
            },
          }}
        />
        <h2 className={styling.modalTitle}>🔑 Reset Password</h2>

        {step === "username" && (
          <form onSubmit={handleUsernameSubmit} className={styling.modalForm}>
            <input
              type="text"
              placeholder="Enter Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={styling.input}
              disabled={loading}
              ref={usernameRef}
            />
            {errorMessage && <div className={styling.error}>{errorMessage}</div>}
            <button type="submit" className={styling.button} disabled={loading}>
              {loading ? "Checking..." : "Next"}
            </button>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handlePasswordSubmit} className={styling.modalForm}>
            {/* New password field */}
            <div className={styling.passbox}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onKeyDown={(e) => handleCapsKey(e, setCapsLockon)}
                onKeyUp={(e) => handleCapsKey(e, setCapsLockon)}
                className={styling.input}
                disabled={loading}
                ref={passwordRef}
              />
              <button
                type="button"
                className={styling.passbutton}
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                <img
                  src={showPassword ? "/hidepass.svg" : "/showpass.svg"}
                  alt={showPassword ? "Hide password" : "Show password"}
                  className={styling.passview}
                  draggable={false}
                />
              </button>
            </div>

            {/* Password strength meter */}
            {newPassword && (
              <div className={styling.strengthWrapper}>
                <div className={styling.strengthBars}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`${styling.strengthBar} ${
                        i <= strength.score
                          ? styling[`score-${strength.score}`]
                          : ""
                      }`}
                    />
                  ))}
                </div>
                <div
                  className={`${styling.strengthText} ${
                    styling[`score-${strength.score}`]
                  }`}
                >
                  Strength:{" "}
                  {["Very Weak", "Weak", "Fair", "Good", "Strong"][
                    strength.score
                  ]}
                </div>
              </div>
            )}

            {/* Confirm password field */}
            <div className={styling.passbox}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={(e) => handleCapsKey(e, setCapsLockon)}
                onKeyUp={(e) => handleCapsKey(e, setCapsLockon)}
                className={styling.input}
                disabled={loading}
                ref={confirmRef}
              />
              <button
                type="button"
                className={styling.passbutton}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                <img
                  src={showConfirmPassword ? "/hidepass.svg" : "/showpass.svg"}
                  alt={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className={styling.passview}
                  draggable={false}
                />
              </button>
            </div>
            {capslockon && (
            <div className={styling.capswarning}>⚠️ Warning: Caps Lock is ON</div>
          )}

            {errorMessage && <div className={styling.error}>{errorMessage}</div>}
            <button type="submit" className={styling.button} disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
