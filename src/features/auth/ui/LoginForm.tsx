import type { SubmitEvent } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type { LoginRequest } from "@/shared/api/types";
import type { ApiServer } from "@/shared/config/servers";
import styles from "./LoginForm.module.css";

interface LoginFormProps {
  servers: readonly ApiServer[];
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (server: ApiServer, credentials: LoginRequest) => void;
}

export function LoginForm({ servers, isSubmitting, error, onSubmit }: LoginFormProps) {
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const server = servers.find(({ id }) => id === form.get("server"));
    if (!server) return;
    onSubmit(server, {
      login: String(form.get("login")).trim(),
      password: String(form.get("password")),
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <TextField select name="server" label="Сервер" defaultValue={servers[0]?.id ?? ""}>
        {servers.map(({ id, name }) => (
          <MenuItem key={id} value={id}>
            {name}
          </MenuItem>
        ))}
      </TextField>
      <TextField name="login" label="Логин" autoComplete="username" required />
      <TextField
        name="password"
        type="password"
        label="Пароль"
        autoComplete="current-password"
        required
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={isSubmitting}>
        Войти
      </Button>
    </form>
  );
}
