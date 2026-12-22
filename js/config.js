// Nekir web settings. Leave supabaseUrl empty to run on sample data (demo mode).
// The anon key is safe to publish: row level security decides what it can read.
// NEVER put the service-role key, the bot token or the Chapa secret here.
window.NEKIR_CONFIG = {
  supabaseUrl: '',        // e.g. 'https://abcd1234.supabase.co'
  supabaseAnonKey: '',
  botUsername: 'Nekir_market_bot',   // public, safe to publish
  jobsKey: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEPi8p_mYOsJ7oh8-hifWe-yC7gfjq6QFbXCc0Sh61Yp-ST7xSE2Kp0TDwVhshLGyI_X-Fs2xVg96AGHLt4boUBQ',   // public half of JOBS_SIGN_KEY: the job page checks channel links with it
};
