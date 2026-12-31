import React, { useState } from 'react';
import { Wallet } from 'lucide-react';
import { Button, Input, Modal, Select } from './ui.jsx';
import { useAppData } from '../context/AppDataContext.jsx';
import { parseRupeesToPaise } from '../utils/money.js';

const CATEGORIES = ['Food/Mess', 'Travel', 'College/Xerox', 'Outings', 'Misc'];
const MODES = ['UPI', 'Cash', 'Card'];

export function QuickExpenseModal({ open, onClose }) {
  const { todayIST, upsertRecord } = useAppData();
  const [amount, setAmount] = useState('');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Food/Mess');
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [spentDate, setSpentDate] = useState(todayIST);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (open) {
      setSpentDate(todayIST);
      setError('');
    }
  }, [open, todayIST]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const amountPaise = parseRupeesToPaise(amount);
    if (!amountPaise) {
      setError('Enter a valid amount greater than ₹0.');
      return;
    }
    if (!itemName.trim()) {
      setError('Add what you bought (for example, Cold coffee or Dosa).');
      return;
    }

    upsertRecord('expenses', {
      amountPaise,
      category,
      itemName: itemName.trim(),
      paymentMode,
      note: note.trim(),
      spentDate,
    });

    setAmount('');
    setItemName('');
    setNote('');
    setError('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Log expense">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error ? (
          <p role="alert" className="rounded-lg border border-risk bg-risk/15 px-3 py-2 text-xs font-semibold text-risk">
            {error}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            id="quick-exp-amount"
            label="Amount (₹)"
            type="number"
            inputMode="decimal"
            step="0.01"
            placeholder="45"
            autoFocus
            onWheel={(e) => e.currentTarget.blur()}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="font-mono tabular-nums"
          />
          <Input
            id="quick-exp-date"
            label="Date"
            type="date"
            value={spentDate}
            onChange={(e) => setSpentDate(e.target.value)}
            className="font-mono tabular-nums"
          />
        </div>

        <Input
          id="quick-exp-item"
          label="What did you buy?"
          type="text"
          placeholder="Masala dosa, cold coffee, Xerox…"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            id="quick-exp-category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Select
            id="quick-exp-mode"
            label="Paid via"
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
          >
            {MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </div>

        <Input
          id="quick-exp-note"
          label="Note (optional)"
          type="text"
          placeholder="Canteen, split later…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            <Wallet className="h-4 w-4" aria-hidden="true" />
            Save expense
          </Button>
        </div>
      </form>
    </Modal>
  );
}
