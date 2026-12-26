-- Deleting an account looks for the codes it redeemed, and a refund for the order of a code.
create index redeem_codes_redeemed_by on redeem_codes (redeemed_by);
create index store_orders_code on store_orders (code_hash);
