import { fileURLToPath } from "url";
import path from "path";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

async function main() {
  const supabase = createClient(
    process.env.VITE_SUPABASE_URL!,
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY!
  );

  const { data, error } = await supabase.from("customers").select("*");

  if (error) {
    console.error("Error:", error.message);
    process.exit(1);
  } else {
    console.log(`Customers: ${data?.length} rows`);
    console.log(JSON.stringify(data, null, 2));
    process.exit(0);
  }
}

main();
