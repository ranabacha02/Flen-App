import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Plus, ArrowUpRight, CreditCard, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function WalletCard({ balance = 0, onTopUp, onTransfer }) {
  const [showTopUp, setShowTopUp] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showPaymentMethod, setShowPaymentMethod] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('card');

  const paymentMethods = [
    { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
    { id: 'wallet', label: 'Mobile Wallet', icon: Wallet },
  ];

  const handleTopUp = () => {
    if (topUpAmount && onTopUp) {
      onTopUp(parseFloat(topUpAmount));
      setTopUpAmount('');
      setShowTopUp(false);
    }
  };

  const handleTransfer = () => {
    if (transferAmount && transferTo && onTransfer) {
      onTransfer(parseFloat(transferAmount), transferTo);
      setTransferAmount('');
      setTransferTo('');
      setShowTransfer(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg"
      >
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-3">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <p className="text-white/60 text-sm mb-1">Wallet Balance</p>
          <p className="text-4xl font-bold">${balance.toFixed(2)}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={() => setShowTopUp(true)}
            className="bg-white text-emerald-600 hover:bg-white/90 flex items-center justify-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Top Up
          </Button>
          <Button
            onClick={() => setShowTransfer(true)}
            className="bg-white/20 text-white hover:bg-white/30 flex items-center justify-center"
          >
            <ArrowUpRight className="w-4 h-4 mr-2" />
            Transfer
          </Button>
        </div>

        <button
          onClick={() => setShowPaymentMethod(true)}
          className="w-full mt-4 flex items-center justify-between text-sm text-white/80 hover:text-white"
        >
          <span>Payment Methods</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>

      {/* Top Up Modal */}
      <Dialog open={showTopUp} onOpenChange={setShowTopUp}>
        <DialogContent className="rounded-3xl max-w-md mx-4">
          <DialogHeader>
            <DialogTitle>Top Up Wallet</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="rounded-xl py-6"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[10, 50, 100].map((amount) => (
                <Button
                  key={amount}
                  variant="outline"
                  onClick={() => setTopUpAmount(amount.toString())}
                  className="rounded-xl"
                >
                  ${amount}
                </Button>
              ))}
            </div>
            <Button
              onClick={handleTopUp}
              className="w-full py-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600"
              disabled={!topUpAmount}
            >
              Add Funds
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transfer Modal */}
      <Dialog open={showTransfer} onOpenChange={setShowTransfer}>
        <DialogContent className="rounded-3xl max-w-md mx-4">
          <DialogHeader>
            <DialogTitle>Transfer Funds</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Recipient Email or Phone</Label>
              <Input
                placeholder="email@example.com"
                value={transferTo}
                onChange={(e) => setTransferTo(e.target.value)}
                className="rounded-xl py-6"
              />
            </div>
            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                placeholder="0.00"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className="rounded-xl py-6"
              />
            </div>
            <Button
              onClick={handleTransfer}
              className="w-full py-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600"
              disabled={!transferAmount || !transferTo}
            >
              Send Transfer
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Methods Modal */}
      <Dialog open={showPaymentMethod} onOpenChange={setShowPaymentMethod}>
        <DialogContent className="rounded-3xl max-w-md mx-4">
          <DialogHeader>
            <DialogTitle>Payment Methods</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-4">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <button
                  key={method.id}
                  onClick={() => setSelectedPayment(method.id)}
                  className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-colors ${
                    selectedPayment === method.id
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950'
                      : 'border-stone-200 dark:border-stone-800 hover:border-stone-300'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    selectedPayment === method.id ? 'bg-emerald-500 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-[#1a1a1a] dark:text-white">{method.label}</span>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}