export const env = {
  port: Number(process.env.PORT ?? 8787),
  nodeEnv: process.env.NODE_ENV ?? "development",
};

export const isProduction = env.nodeEnv === "production";
