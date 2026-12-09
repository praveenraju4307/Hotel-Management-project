import React, { useState, useEffect } from 'react';
import { X, Receipt, CheckCircle2, QrCode, CreditCard, Banknote, Printer, Sparkles, ShieldCheck, Clock, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../utils/sound';
import { generateUPIQRCodeDataUrl } from '../utils/qrHelper';

export default function BillModal({ order, isOpen, onClose, onBillPaid }) {
  const [paymentMode, setPaymentMode] = useState(order?.payment_method || 'UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSettled, setIsSettled] = useState(order?.payment_status === 'Paid');
  const [upiQrDataUrl, setUpiQrDataUrl] = useState(null);
  const [splitGuests, setSplitGuests] = useState(1);

  useEffect(() => {
    if (order?.payment_status === 'Paid') {
      setIsSettled(true);
      if (order.payment_method) {
        setPaymentMode(order.payment_method);
      }
    } else {
      setIsSettled(false);
    }
    setSplitGuests(1);
  }, [order?.payment_status, order?.payment_method, order?.id]);

  const subtotal = order?.subtotal || order?.items?.reduce((a, b) => a + (b.price * b.quantity), 0) || 0;
  const cgst = Math.round(subtotal * 0.025);
  const sgst = Math.round(subtotal * 0.025);
  const grandTotal = order?.grand_total || (subtotal + cgst + sgst);
  const splitShare = splitGuests > 1 ? Math.ceil(grandTotal / splitGuests) : grandTotal;

  useEffect(() => {
    if (isOpen && grandTotal > 0) {
      generateUPIQRCodeDataUrl(splitShare, 'swagatamheritage@upi', 'The Grand Maharaja')
        .then(url => setUpiQrDataUrl(url))
        .catch(console.error);
    }
  }, [isOpen, grandTotal, splitShare]);

  if (!isOpen || !order) return null;

  const handlePay = async () => {
    setIsProcessing(true);
    soundManager.playClick();

    try {
      const res = await fetch(`/api/orders/${order.id || order.order_number}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_method: paymentMode })
      });
      const data = await res.json();

      if (data.success) {
        soundManager.playSuccessChime();
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
        setIsSettled(true);
        if (onBillPaid) onBillPaid(order.id || order.order_number);
      }
    } catch (err) {
      console.error(err);
      alert('Payment processing error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative text-stone-900 border border-stone-200 print:m-0 print:border-none print:shadow-none max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-4 bg-stone-900 text-stone-100 flex items-center justify-between border-b border-amber-600/30 print:hidden flex-shrink-0">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-amber-400" />
            <h3 className="font-royal text-base font-bold text-amber-200">Official Dining Invoice</h3>
          </div>
          <div className="flex items-center gap-2">
            {/* Payment Status Badge */}
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border shadow-sm transition-all ${
                isSettled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}
            >
              {isSettled ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Paid ({order.payment_method || paymentMode})</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span>Payment Pending</span>
                </>
              )}
            </span>

            <button
              onClick={handlePrint}
              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs flex items-center gap-1 transition-colors"
              title="Print Receipt"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {/* Hotel Crest & Details */}
          <div className="text-center pb-3 border-b border-dashed border-stone-300 space-y-1">
            <div className="inline-block p-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-serif font-bold">
              SWAGATAM HERITAGE
            </div>
            <h2 className="font-royal text-xl font-extrabold text-stone-900 tracking-wider">
              Palace Dining & Suites
            </h2>
            <p className="text-[11px] text-stone-500">
              Heritage Court Road, Palace Grounds • GSTIN: 08AAACH7829M1Z9
            </p>
            <div className="flex items-center justify-between text-[11px] text-stone-600 pt-2 font-mono">
              <span>Bill No: INV-{order.order_number || '2026'}</span>
              <span>Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-stone-600 font-mono">
              <span>Location: <strong>{order.table_number}</strong></span>
              <span>Guest: <strong>{order.customer_name}</strong></span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-stone-700 font-mono pt-1 border-t border-stone-200 mt-1">
              <span>Payment Status:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded text-[10px] tracking-wide inline-flex items-center gap-1 border ${
                  isSettled
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}
              >
                {isSettled ? `PAID (${order.payment_method || paymentMode})` : 'PAYMENT PENDING'}
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="space-y-2">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-stone-300 text-stone-500 font-medium">
                  <th className="text-left pb-1.5">Delicacy & Chef</th>
                  <th className="text-center pb-1.5">Qty</th>
                  <th className="text-right pb-1.5">Rate</th>
                  <th className="text-right pb-1.5">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {order.items && order.items.map((item, idx) => (
                  <tr key={idx} className="py-2">
                    <td className="py-1.5 text-stone-800 font-medium">
                      {item.item_name || item.name}
                      <span className="block text-[10px] text-stone-500">
                        {item.chef_name ? `Chef ${item.chef_name.split(' ')[1]}` : ''} • {item.spice_level}
                      </span>
                    </td>
                    <td className="py-1.5 text-center text-stone-600 font-mono">{item.quantity}</td>
                    <td className="py-1.5 text-right text-stone-600 font-mono">₹{item.price}</td>
                    <td className="py-1.5 text-right font-bold text-stone-900 font-mono">
                      ₹{item.price * item.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax Calculation */}
          <div className="border-t border-dashed border-stone-300 pt-3 space-y-1.5 text-xs text-stone-600">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-mono">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-stone-500 text-[11px]">
              <span>CGST (2.5%):</span>
              <span className="font-mono">₹{cgst}</span>
            </div>
            <div className="flex justify-between text-stone-500 text-[11px]">
              <span>SGST (2.5%):</span>
              <span className="font-mono">₹{sgst}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-stone-900 pt-2 border-t border-stone-300">
              <span className="font-royal">Total Amount Payable:</span>
              <span className="font-royal text-base text-amber-800 font-bold font-mono">
                ₹{grandTotal}
              </span>
            </div>
          </div>

          {/* Payment Method Selector or Paid Stamp */}
          {isSettled ? (
            <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-300 text-center space-y-1 animate-fadeIn">
              <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                PAID & SETTLED ({paymentMode})
              </div>
              <p className="text-[11px] text-emerald-800">
                Thank you for honoring us with your dining presence!
              </p>
            </div>
          ) : (
            <div className="pt-2 border-t border-stone-200 print:hidden space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-700 block">
                Select Payment Method
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMode('UPI')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                    paymentMode === 'UPI'
                      ? 'bg-amber-600 text-white border-amber-600 shadow'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-amber-400'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  UPI / QR
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('Cash')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                    paymentMode === 'Cash'
                      ? 'bg-amber-600 text-white border-amber-600 shadow'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-amber-400'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  Cash
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMode('Card')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                    paymentMode === 'Card'
                      ? 'bg-amber-600 text-white border-amber-600 shadow'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-amber-400'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  Card
                </button>
              </div>

              {/* Group Fair-Split Selector */}
              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-stone-700 font-semibold">
                  <Users className="w-3.5 h-3.5 text-amber-600" />
                  <span>AI Fair-Split (with GST):</span>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 6].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setSplitGuests(cnt)}
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-all ${
                        splitGuests === cnt
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white text-stone-700 border-stone-300 hover:border-amber-400'
                      }`}
                    >
                      {cnt === 1 ? 'Full' : `÷${cnt}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Real QR Code for UPI Payment */}
              {paymentMode === 'UPI' && (
                <div className="bg-amber-50/70 rounded-2xl p-3 border border-amber-200 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase text-amber-800 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      {splitGuests > 1 ? `Per-Person Fair Split (${splitGuests} Guests)` : 'Scan & Pay via any UPI App'}
                    </span>
                    <p className="text-xs font-bold text-stone-800">swagatamheritage@upi</p>
                    <p className="text-[11px] font-extrabold text-amber-900">
                      ₹{splitShare} {splitGuests > 1 && <span className="text-[10px] font-normal text-stone-600">(Total ₹{grandTotal})</span>}
                    </p>
                    <div className="flex gap-1.5 pt-0.5 text-[9px] text-stone-500 font-semibold">
                      <span>GPay</span> • <span>PhonePe</span> • <span>Paytm</span>
                    </div>
                  </div>
                  <div className="w-20 h-20 bg-white p-1 rounded-xl border border-stone-300 flex items-center justify-center shadow-sm">
                    {upiQrDataUrl ? (
                      <img src={upiQrDataUrl} alt="UPI Payment QR" className="w-full h-full object-contain rounded" />
                    ) : (
                      <QrCode className="w-14 h-14 text-stone-900" />
                    )}
                  </div>
                </div>
              )}

              {paymentMode === 'Cash' && (
                <div className="bg-stone-100 rounded-xl p-3 text-xs text-stone-600">
                  Please hand over exact cash to your table steward or pay at the royal cashier desk.
                </div>
              )}

              {paymentMode === 'Card' && (
                <div className="bg-stone-100 rounded-xl p-3 text-xs text-stone-600">
                  Contactless POS machine will be brought to {order.table_number}.
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        {!isSettled && (
          <div className="p-4 bg-stone-50 border-t border-stone-200 flex-shrink-0 print:hidden">
            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-sm shadow-xl active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isProcessing ? 'Settling Payment...' : `Confirm & Pay ₹${grandTotal} via ${paymentMode}`}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
