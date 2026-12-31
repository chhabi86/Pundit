alter table chat_messages add column if not exists sequence_number bigserial;

create index if not exists chat_messages_order_idx
  on chat_messages (customer_id, created_at, sequence_number);
