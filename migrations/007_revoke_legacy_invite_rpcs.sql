-- ═══════════════════════════════════════════════════════
--  007 — Bloqueia as RPCs legadas de convite
--  O fluxo de convite foi substituído pela Edge Function create-admin-member
--  e nenhuma página chama mais estas funções, mas convites antigos não usados
--  ainda permitiam que um usuário autenticado virasse admin via redeem_invite.
--  Reversão: grant execute das duas funções para os papéis necessários.
-- ═══════════════════════════════════════════════════════

revoke execute on function public.validate_invite(uuid)     from public, anon, authenticated;
revoke execute on function public.redeem_invite(uuid, text) from public, anon, authenticated;
