import mysql2 from "mysql2/promise";
import { getEnvironmentVar } from "config/env/env";
import { writeConsoleLog, writeErrorLog } from "src/modules/logger";

// connect mysql database

const getPositiveInteger = (key: string, defaultValue: number): number => {
  const value = Number.parseInt(
    String(getEnvironmentVar(key, defaultValue)),
    10,
  );

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${key} must be a positive integer.`);
  }

  return value;
};

const connectionLimit = getPositiveInteger("DB_CONNECTION_LIMIT", 3);
const maxIdleConnections = Math.min(
  getPositiveInteger("DB_MAX_IDLE_CONNECTIONS", 2),
  connectionLimit,
);

let dbPool: mysql2.Pool = mysql2.createPool({
  host: getEnvironmentVar("DB_HOST", "localhost"),
  port: parseInt(getEnvironmentVar("DB_PORT", 3306), 10),
  user: getEnvironmentVar("DB_USERNAME", "root"),
  password: getEnvironmentVar("DB_PASSWORD"),
  database: getEnvironmentVar("DB_DATABASE"),
  dateStrings: true,
  timezone: "Z",
  waitForConnections: true,
  connectionLimit,
  maxIdle: maxIdleConnections,
  idleTimeout: 30_000,
  queueLimit: getPositiveInteger("DB_CONNECTION_QUEUE_LIMIT", 20),
});

dbPool
  .getConnection()
  .then((connection) => {
    connection.release();
  })
  .catch((error) => {
    writeErrorLog(`MySQL server connection error.\n${JSON.stringify(error)}`);
    writeConsoleLog(
      "error",
      `MySQL server connection error.\n${JSON.stringify(error)}`
    );
    throw error;
  });

const getDBName = (): string => {
  return getEnvironmentVar("DB_DATABASE");
};

export { dbPool, getDBName };
