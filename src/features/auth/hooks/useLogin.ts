import { useState } from "react";
import { useApi } from "@/shared/api/ApiContext";
import { ApiRequestError } from "@/shared/api/client";
import type { LoginRequest } from "@/shared/api/types";
import type { ApiServer } from "@/shared/config/servers";
import { useAppDispatch } from "@/shared/store/useAppDispatch";
import { logIn } from "../api/authApi";
import { loggedIn } from "../model/authSlice";

/**
 * Состояние формы остаётся локальным: пароль не должен попасть в действия Redux и DevTools.
 * В store уходит только готовый сеанс.
 */
export function useLogin() {
  const api = useApi();
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (server: ApiServer, credentials: LoginRequest) => {
    setIsSubmitting(true);
    setError(null);
    try {
      dispatch(loggedIn(await logIn(api, server, credentials)));
    } catch (failure) {
      if (!(failure instanceof ApiRequestError)) throw failure;
      setError(failure.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return { submit, isSubmitting, error };
}
