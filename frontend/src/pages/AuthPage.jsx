import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const initialRegisterState = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  bio: ""
};

const AuthPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState(initialRegisterState);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const payload = isRegister ? registerForm : loginForm;
      const { data } = await api.post(endpoint, payload);
      login(data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="hero-panel">
        <p className="eyebrow">MERN Notes Sharing</p>
        <h1>Share notes, assignments, PDFs, and quick updates in one place.</h1>
        <p>
          Built for student groups and small teams with timeline posts, local file uploads,
          messaging, search, follows, and email notifications.
        </p>
      </section>

      <section className="auth-card">
        <div className="tab-row">
          <button
            className={!isRegister ? "active" : ""}
            type="button"
            onClick={() => setIsRegister(false)}
          >
            Login
          </button>
          <button
            className={isRegister ? "active" : ""}
            type="button"
            onClick={() => setIsRegister(true)}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister ? (
            <>
              <input
                placeholder="Full name"
                value={registerForm.fullName}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, fullName: event.target.value }))
                }
                required
              />
              <input
                placeholder="Username"
                value={registerForm.username}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, username: event.target.value }))
                }
                required
              />
              <input
                placeholder="Email"
                type="email"
                value={registerForm.email}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, email: event.target.value }))
                }
                required
              />
              <input
                placeholder="Password"
                type="password"
                value={registerForm.password}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, password: event.target.value }))
                }
                required
              />
              <textarea
                placeholder="Bio"
                value={registerForm.bio}
                onChange={(event) =>
                  setRegisterForm((current) => ({ ...current, bio: event.target.value }))
                }
              />
            </>
          ) : (
            <>
              <input
                placeholder="Email"
                type="email"
                value={loginForm.email}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, email: event.target.value }))
                }
                required
              />
              <input
                placeholder="Password"
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm((current) => ({ ...current, password: event.target.value }))
                }
                required
              />
            </>
          )}

          {error ? <p className="error-text">{error}</p> : null}

          <button className="primary-btn" type="submit" disabled={submitting}>
            {submitting ? "Please wait..." : isRegister ? "Create account" : "Login"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AuthPage;
