import { Fragment } from "react";
import styles from "./DemoAccounts.module.css";
import { mockServers } from "./servers";

/** Подсказка на странице входа. Показывается только в режиме mock. */
export function DemoAccounts() {
  return (
    <div className={styles.root}>
      <p className={styles.title}>Демо-пользователи, логин и пароль:</p>
      <dl className={styles.list}>
        {mockServers.map(({ id, name, accounts }) => (
          <Fragment key={id}>
            <dt>{name}</dt>
            <dd>
              {accounts.map(({ user, password }) => (
                <div key={user.id}>
                  <code>{user.login}</code> / <code>{password}</code>
                </div>
              ))}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}
