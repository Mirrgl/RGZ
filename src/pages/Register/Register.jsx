import { useState } from "react";
import styles from "./Register.module.css";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
export default function Register() {
  const navigate = useNavigate();
  const {
    register: registerUser,
    verifyEmail,
    resendCode
  } = useAuth();
  const {
    push
  } = useToast();
  const [step, setStep] = useState(1);
  const [requestId, setRequestId] = useState(null);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: {
      errors
    },
    setError
  } = useForm({
    mode: "onSubmit"
  });
  const onSubmitRequest = handleSubmit(async values => {
    setIsSubmitting(true);
    const result = await registerUser(values.username, values.fullName, values.email);
    setIsSubmitting(false);
    if (result.ok) {
      setRequestId(result.requestId);
      setEmail(result.email);
      setStep(2);
    } else {
      if (result.details) {
        Object.entries(result.details).forEach(([field, msg]) => {
          setError(field, {
            type: "server",
            message: msg
          });
        });
      } else {
        setError("root.serverError", {
          type: "server",
          message: result.message || "Ошибка регистрации"
        });
      }
    }
  });
  const onSubmitCode = handleSubmit(async values => {
    if (!requestId) return;
    setIsSubmitting(true);
    const result = await verifyEmail(requestId, values.code);
    setIsSubmitting(false);
    if (result.ok) {
      push("Email подтверждён. Ожидайте одобрения администратора.", "success");
      navigate("/login");
    } else {
      setError("root.serverError", {
        type: "server",
        message: result.message || "Ошибка подтверждения"
      });
    }
  });
  async function handleResend() {
    if (!requestId) return;
    setIsSubmitting(true);
    const result = await resendCode(requestId);
    setIsSubmitting(false);
    if (result.ok) {
      push("Код отправлен повторно", "success");
    } else {
      setError("root.serverError", {
        type: "server",
        message: result.message || "Ошибка повторной отправки"
      });
    }
  }
  return <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Регистрация</h1>
          <p className={styles.subtitle}>
            {step === 1 ? "Создание заявки в системе учёта инцидентов" : "Подтверждение email"}
          </p>
        </div>

        {step === 1 && <form className={styles.form} onSubmit={onSubmitRequest}>
            <div className={styles.field}>
              <label htmlFor="username" className={styles.label}>Логин</label>
              <input id="username" type="text" className={styles.input} placeholder="Придумайте логин" {...register("username", {
            required: "Пустой логин",
            minLength: {
              value: 3,
              message: "Минимум 3 символа"
            }
          })} />
              {errors.username && <p className={styles.error}>{errors.username?.message}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="fullName" className={styles.label}>ФИО</label>
              <input id="fullName" type="text" className={styles.input} placeholder="Введите ФИО" {...register("fullName", {
            required: "Пустое ФИО",
            minLength: {
              value: 2,
              message: "Минимум 2 символа"
            }
          })} />
              {errors.fullName && <p className={styles.error}>{errors.fullName?.message}</p>}
            </div>

            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>Email</label>
              <input id="email" type="email" className={styles.input} placeholder="example@mail.ru" {...register("email", {
            required: "Пустой email",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Некорректный email"
            }
          })} />
              {errors.email && <p className={styles.error}>{errors.email?.message}</p>}
            </div>

            {errors.root?.serverError && <p className={styles.error}>{errors.root?.serverError.message}</p>}

            <button type="submit" className={styles.button} disabled={isSubmitting}>
              {isSubmitting ? "Отправка..." : "Отправить заявку"}
            </button>

            <p className={styles.footer}>
              Уже есть аккаунт?{" "}
              <Link to="/login" style={{
            color: "#111827",
            fontWeight: 700
          }}>Войти</Link>
            </p>
          </form>}

        {step === 2 && <form className={styles.form} onSubmit={onSubmitCode}>
            <p className={styles.info}>
              На адрес <strong>{email}</strong> отправлен 6-значный код. Введите его ниже.
            </p>

            <div className={styles.field}>
              <label htmlFor="code" className={styles.label}>Код подтверждения</label>
              <input id="code" type="text" inputMode="numeric" maxLength={6} className={styles.input} placeholder="000000" {...register("code", {
            required: "Введите код",
            pattern: {
              value: /^\d{6}$/,
              message: "Код должен содержать 6 цифр"
            }
          })} />
              {errors.code && <p className={styles.error}>{errors.code?.message}</p>}
            </div>

            {errors.root?.serverError && <p className={styles.error}>{errors.root?.serverError.message}</p>}

            <button type="submit" className={styles.button} disabled={isSubmitting}>
              {isSubmitting ? "Проверка..." : "Подтвердить"}
            </button>

            <button type="button" className={styles.ghostBtn} onClick={handleResend} disabled={isSubmitting}>
              Отправить код повторно
            </button>

            <p className={styles.footer}>
              <Link to="/login" style={{
            color: "#111827",
            fontWeight: 700
          }}>Войти</Link>
            </p>
          </form>}
      </section>
    </main>;
}