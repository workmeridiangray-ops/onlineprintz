import "server-only";
import path from "path";

/**
 * Where the SQLite database and locally stored files live.
 * On Hostinger, point DATA_DIR at a folder OUTSIDE the app (e.g. /home/<user>/onlineprintz-data)
 * so orders and uploads survive redeploys.
 */
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), "data");
