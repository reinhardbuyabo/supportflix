import "dotenv/config";
import { supabase } from "./config/supabase";

const { data, error } = await supabase.from("customers").select("*");

if (error) {
  console.error("Error:", error.message);
} else {
  console.log(`Customers: ${data?.length} rows`);
  console.log(JSON.stringify(data, null, 2));
}

process.exit(0);
