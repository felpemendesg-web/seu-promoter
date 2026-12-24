// Mesmo config do painel admin — apenas leitura pública (anon key)
const SUPABASE_URL  = 'https://ygbmjiosphwkwbvmgorm.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlnYm1qaW9zcGh3a3didm1nb3JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwMTU1MzMsImV4cCI6MjA5ODU5MTUzM30.MWlbSeKa-pL4goeKmTzrANRMva6-GydkNPAyhjfHPI8';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);

// Eventos já realizados saem das listagens sozinhos, mas a página /evento/<slug>
// continua no ar. O evento só some às 6h (Brasília) do dia seguinte, porque muitos
// viram a madrugada: UTC-3 menos 6h = 9h.
const AGENDA_CUTOFF = new Date(Date.now() - 9 * 3600 * 1000).toISOString().slice(0, 10);
const UPCOMING_FILTER = `date.gte.${AGENDA_CUTOFF},date.is.null`; // usar em .or()
const isPastEvent = (ev) => !!ev.date && ev.date < AGENDA_CUTOFF;
