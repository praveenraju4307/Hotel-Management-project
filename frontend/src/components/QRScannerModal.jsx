import React, { useState, useEffect, useRef } from 'react';
import { 
  X, QrCode, CheckCircle2, Sparkles, MapPin, Users, Camera, 
  Download, Copy, Check, Printer, ExternalLink, RefreshCw, Eye
} from 'lucide-react';
import { soundManager } from '../utils/sound';
import { generateTableQRDataUrl, downloadImage, getTableQRUrl } from '../utils/qrHelper';

const FALLBACK_TABLES = Array.from({ length: 12 }, (_, i) => {
  const num = i + 1;
  const table_number = num < 10 ? `Table 0${num}` : `Table ${num}`;
  const capacity = num % 3 === 0 ? 6 : (num % 2 === 0 ? 4 : 2);
  const section = num <= 4 
    ? 'Royal Courtyard (AC)' 
    : num <= 8 
    ? 'Maharaja Family Hall' 
    : 'Heritage Terrace Garden';
  const qr_token = `QR-HERITAGE-TBL-${num}`;
  return {
    id: num,
    table_number,
    capacity,
    section,
    status: 'Available',
    qr_token,
  };
});

export default function QRScannerModal({ 
  isOpen, 
  onClose, 
  tables = [], 
  currentTable, 
  onSelectTable,
  initialView = 'single' // 'single' | 'all' | 'camera'
}) {
  const activeTables = (tables && tables.length > 0) ? tables : FALLBACK_TABLES;
  
  const [activeTab, setActiveTab] = useState(initialView); // 'single' | 'all' | 'camera'
  const [selectedTableNumber, setSelectedTableNumber] = useState(currentTable || 'Table 04');
  const [qrCodeMap, setQrCodeMap] = useState({}); // { [table_number]: dataUrl }
  const [isScanning, setIsScanning] = useState(false);
  const [scannedSuccess, setScannedSuccess] = useState(null);
  const [copiedTable, setCopiedTable] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Sync selected table when modal opens or currentTable changes
  useEffect(() => {
    if (isOpen) {
      if (currentTable) {
        setSelectedTableNumber(currentTable);
      }
      setActiveTab(initialView || 'single');
    }
  }, [isOpen, currentTable, initialView]);

  // Generate QR codes for all tables
  useEffect(() => {
    let isMounted = true;
    async function generateAllQRCodes() {
      const map = {};
      for (const t of activeTables) {
        try {
          const { dataUrl } = await generateTableQRDataUrl(t.table_number, t.qr_token, {
            width: 320,
            margin: 2,
            darkColor: '#1c1917',
            lightColor: '#ffffff'
          });
          map[t.table_number] = dataUrl;
        } catch (e) {
          console.error('Error generating QR for', t.table_number, e);
        }
      }
      if (isMounted) {
        setQrCodeMap(map);
      }
    }

    if (isOpen) {
      generateAllQRCodes();
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, activeTables]);

  // Clean up camera stream on unmount or tab switch
  useEffect(() => {
    if (activeTab !== 'camera' && streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!isOpen && streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Active table object
  const activeTableObj = activeTables.find(t => t.table_number === selectedTableNumber) || activeTables[0];
  const activeQrDataUrl = qrCodeMap[activeTableObj.table_number];

  // Camera start handler
  const handleStartCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser environment.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      console.warn('Camera stream error:', err);
      setCameraError('Camera unavailable or permission denied. You can use the simulated scanner below!');
      setCameraActive(false);
    }
  };

  const handleStopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Simulate scan handler
  const handleSimulateScan = (tableNumber) => {
    setIsScanning(true);
    soundManager.playClick();

    setTimeout(() => {
      setIsScanning(false);
      setScannedSuccess(tableNumber);
      soundManager.playSuccessChime();
      onSelectTable(tableNumber);
      
      setTimeout(() => {
        setScannedSuccess(null);
        handleStopCamera();
        onClose();
      }, 1000);
    }, 1100);
  };

  // Copy table URL
  const handleCopyLink = (table) => {
    const url = getTableQRUrl(table.table_number, table.qr_token);
    navigator.clipboard?.writeText(url);
    setCopiedTable(table.table_number);
    soundManager.playClick();
    setTimeout(() => setCopiedTable(null), 2000);
  };

  // Download table plaque
  const handleDownloadPlaque = (table) => {
    const dataUrl = qrCodeMap[table.table_number];
    if (dataUrl) {
      downloadImage(dataUrl, `${table.table_number.replace(/\s+/g, '_')}_QR_Plaque.png`);
      soundManager.playSuccessChime();
    }
  };

  // Print all standees
  const handlePrintAll = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="bg-stone-900 border border-amber-600/40 rounded-3xl max-w-2xl w-full my-auto overflow-hidden shadow-2xl relative text-stone-100 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-amber-600/20 bg-stone-950/70 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500/25 to-amber-600/10 border border-amber-500/40 text-amber-300 shadow-inner">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-royal text-lg sm:text-xl font-bold text-amber-200 tracking-wide flex items-center gap-2">
                Table QR Scanner & Plaques
                <span className="text-[10px] uppercase font-sans tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">
                  12 Tables
                </span>
              </h3>
              <p className="text-xs text-stone-400">
                Every table has its own unique scannable QR code & royal standee
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              handleStopCamera();
              onClose();
            }}
            className="p-2 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition-colors border border-transparent hover:border-stone-700"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center px-5 sm:px-6 py-2.5 bg-stone-950/40 border-b border-amber-600/15 gap-2 overflow-x-auto flex-shrink-0">
          <button
            onClick={() => setActiveTab('single')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'single'
                ? 'bg-amber-600 text-stone-950 shadow-md font-bold'
                : 'text-stone-300 hover:text-amber-300 hover:bg-stone-800/60'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            Active Table QR Plaque
          </button>

          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'all'
                ? 'bg-amber-600 text-stone-950 shadow-md font-bold'
                : 'text-stone-300 hover:text-amber-300 hover:bg-stone-800/60'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            All 12 Table Standees (Print Sheet)
          </button>

          <button
            onClick={() => setActiveTab('camera')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'camera'
                ? 'bg-amber-600 text-stone-950 shadow-md font-bold'
                : 'text-stone-300 hover:text-amber-300 hover:bg-stone-800/60'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Camera Scanner
          </button>
        </div>

        {/* Modal Body with Scrollable Area */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* ========================================================= */}
          {/* TAB 1: SINGLE TABLE QR PLAQUE VIEW (DEFAULT & INTERACTIVE) */}
          {/* ========================================================= */}
          {activeTab === 'single' && (
            <div className="space-y-6">
              
              {/* Featured Table QR Standee Card */}
              <div className="relative bg-gradient-to-b from-stone-950 to-stone-900 rounded-3xl border-2 border-amber-500/50 p-5 sm:p-6 shadow-xl overflow-hidden">
                
                {/* Royal Corner Accents */}
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-amber-400"></div>
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-amber-400"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-amber-400"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-amber-400"></div>

                {/* Laser animation when scanning */}
                {isScanning && (
                  <div className="absolute inset-x-6 top-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_20px_#f59e0b] animate-bounce z-10"></div>
                )}

                {/* Success Banner Overlay */}
                {scannedSuccess && (
                  <div className="absolute inset-0 bg-stone-950/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-6 animate-fadeIn">
                    <CheckCircle2 className="w-16 h-16 text-emerald-400 mb-2 animate-bounce" />
                    <h4 className="font-royal text-2xl font-bold text-white mb-1">
                      Connected to {scannedSuccess}!
                    </h4>
                    <p className="text-xs text-amber-300 font-medium">
                      Table token verified. Welcome to The Grand Maharaja dining room!
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center gap-6">
                  
                  {/* Left: Real High-Contrast Table QR Code */}
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className="relative p-3 bg-white rounded-2xl shadow-2xl border-2 border-amber-400/80 group">
                      {activeQrDataUrl ? (
                        <img 
                          src={activeQrDataUrl} 
                          alt={`${activeTableObj.table_number} QR Code`} 
                          className="w-40 h-40 sm:w-44 sm:h-44 object-contain rounded-lg"
                        />
                      ) : (
                        <div className="w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center bg-stone-100 rounded-lg">
                          <RefreshCw className="w-8 h-8 text-amber-600 animate-spin" />
                        </div>
                      )}
                      
                      {/* Mini Plaque Badge on QR */}
                      <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-stone-900 border border-amber-500 text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shadow-md">
                        {activeTableObj.table_number}
                      </div>
                    </div>

                    <span className="text-[10px] text-stone-400 mt-3 text-center">
                      Point phone camera at QR to order
                    </span>
                  </div>

                  {/* Right: Plaque Details & Action Controls */}
                  <div className="flex-1 text-center sm:text-left space-y-3 w-full">
                    
                    <div>
                      <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400/90 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          Royal Plaque Standee
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-stone-800 text-stone-300 border border-stone-700">
                          {activeTableObj.qr_token}
                        </span>
                      </div>
                      
                      <h4 className="font-royal text-2xl font-bold text-amber-200">
                        {activeTableObj.table_number}
                      </h4>
                      <p className="text-xs text-stone-300 font-medium">
                        {activeTableObj.section}
                      </p>
                      <div className="flex items-center justify-center sm:justify-start gap-3 mt-1 text-[11px] text-stone-400">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-amber-400" />
                          Seating for {activeTableObj.capacity} Guests
                        </span>
                        <span>•</span>
                        <span className="text-emerald-400 font-medium flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                          {activeTableObj.status}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-2">
                      <button
                        onClick={() => handleSimulateScan(activeTableObj.table_number)}
                        disabled={isScanning}
                        className="flex-1 min-w-[140px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs transition-all shadow-md flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                      >
                        <QrCode className="w-4 h-4" />
                        {isScanning ? 'Scanning...' : `Simulate Scan (${activeTableObj.table_number})`}
                      </button>

                      <button
                        onClick={() => handleCopyLink(activeTableObj)}
                        className="px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-amber-600/30 hover:border-amber-500 text-stone-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                        title="Copy direct QR URL link"
                      >
                        {copiedTable === activeTableObj.table_number ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-amber-400" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleDownloadPlaque(activeTableObj)}
                        className="px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 border border-amber-600/30 hover:border-amber-500 text-stone-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                        title="Download printable QR image"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                        <span>Save PNG</span>
                      </button>
                    </div>

                    {/* Direct URL text preview */}
                    <div className="pt-1">
                      <p className="text-[10px] text-stone-500 truncate font-mono bg-stone-950/80 px-2.5 py-1 rounded-lg border border-stone-800">
                        {getTableQRUrl(activeTableObj.table_number, activeTableObj.qr_token)}
                      </p>
                    </div>

                  </div>

                </div>

              </div>

              {/* Quick Select Table Grid (12 Tables) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      Select Table to View Its Unique QR Code
                    </span>
                    <p className="text-[11px] text-stone-400">
                      Click any table below to preview its dedicated scannable code
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-stone-400">Current Table:</span>{' '}
                    <span className="text-amber-400 font-bold text-xs bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                      {currentTable || 'None'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {activeTables.map((t) => {
                    const isPreviewed = selectedTableNumber === t.table_number;
                    const isCurrent = currentTable === t.table_number;

                    return (
                      <button
                        key={t.id || t.table_number}
                        onClick={() => setSelectedTableNumber(t.table_number)}
                        className={`p-3 rounded-2xl border text-left transition-all relative group cursor-pointer ${
                          isPreviewed
                            ? 'bg-amber-600 text-stone-950 border-amber-300 shadow-lg scale-[1.02] ring-2 ring-amber-400/50'
                            : isCurrent
                            ? 'bg-stone-800 border-amber-500/70 text-amber-200'
                            : 'bg-stone-800/80 hover:bg-stone-700/80 border-amber-600/20 text-stone-200 hover:border-amber-500'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs flex items-center gap-1.5">
                            <QrCode className={`w-3.5 h-3.5 ${isPreviewed ? 'text-stone-950' : 'text-amber-400'}`} />
                            {t.table_number}
                          </span>
                          <span className={`text-[10px] flex items-center gap-0.5 ${isPreviewed ? 'text-stone-900 font-bold' : 'text-stone-400'}`}>
                            <Users className="w-3 h-3" />
                            {t.capacity}
                          </span>
                        </div>
                        
                        <p className={`text-[10px] truncate mt-1 ${isPreviewed ? 'text-stone-900 font-medium' : 'text-stone-400'}`}>
                          {t.section}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-[9px]">
                          <span className={`font-mono px-1.5 py-0.5 rounded ${
                            isPreviewed ? 'bg-amber-700 text-stone-950 font-bold' : 'bg-stone-900 text-stone-400'
                          }`}>
                            {t.qr_token}
                          </span>
                          {isCurrent && (
                            <span className="font-bold text-amber-300">
                              Active
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: ALL 12 TABLE STANDEES (PRINT SHEET GALLERY)       */}
          {/* ========================================================= */}
          {activeTab === 'all' && (
            <div className="space-y-4">
              
              {/* Print Header & Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-stone-950/70 border border-amber-600/30">
                <div>
                  <h4 className="font-royal text-base font-bold text-amber-200 flex items-center gap-2">
                    <Printer className="w-4 h-4 text-amber-400" />
                    All 12 Table QR Standees (Print & Setup Gallery)
                  </h4>
                  <p className="text-xs text-stone-400">
                    Each plaque has a distinct QR code. Print and place on restaurant dining tables!
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintAll}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print All 12 Standees
                  </button>
                </div>
              </div>

              {/* Grid of all 12 standees */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[58vh] overflow-y-auto pr-1">
                {activeTables.map((t) => {
                  const dataUrl = qrCodeMap[t.table_number];
                  const isCurrent = currentTable === t.table_number;

                  return (
                    <div
                      key={t.id || t.table_number}
                      className="bg-stone-950 rounded-2xl border border-amber-600/40 p-4 flex flex-col items-center text-center relative group hover:border-amber-400 transition-all shadow-lg"
                    >
                      {/* Corner Accents */}
                      <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t border-l border-amber-400/80"></div>
                      <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t border-r border-amber-400/80"></div>

                      <div className="text-[10px] font-royal uppercase tracking-widest text-amber-400/80 mb-0.5">
                        The Grand Maharaja
                      </div>
                      
                      <h5 className="font-royal text-lg font-bold text-amber-200">
                        {t.table_number}
                      </h5>
                      
                      <p className="text-[11px] text-stone-400 mb-2 truncate max-w-full">
                        {t.section} • {t.capacity} Guests
                      </p>

                      {/* Scannable QR Code */}
                      <div className="p-2 bg-white rounded-xl shadow-md border border-amber-400/50 mb-2">
                        {dataUrl ? (
                          <img 
                            src={dataUrl} 
                            alt={`${t.table_number} QR Code`} 
                            className="w-28 h-28 object-contain rounded"
                          />
                        ) : (
                          <div className="w-28 h-28 flex items-center justify-center bg-stone-100">
                            <RefreshCw className="w-6 h-6 text-amber-600 animate-spin" />
                          </div>
                        )}
                      </div>

                      <span className="text-[10px] text-stone-400 font-mono mb-3">
                        {t.qr_token}
                      </span>

                      {/* Card Action Buttons */}
                      <div className="w-full grid grid-cols-3 gap-1.5 pt-1 border-t border-stone-800">
                        <button
                          onClick={() => handleSimulateScan(t.table_number)}
                          className={`col-span-1 px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                            isCurrent
                              ? 'bg-amber-600 text-stone-950'
                              : 'bg-stone-800 hover:bg-stone-700 text-amber-300'
                          }`}
                          title="Connect to this table"
                        >
                          {isCurrent ? 'Active' : 'Select'}
                        </button>

                        <button
                          onClick={() => handleCopyLink(t)}
                          className="col-span-1 px-2 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-[10px] font-medium transition-all"
                          title="Copy Link"
                        >
                          {copiedTable === t.table_number ? 'Copied!' : 'Link'}
                        </button>

                        <button
                          onClick={() => handleDownloadPlaque(t)}
                          className="col-span-1 px-2 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white text-[10px] font-medium transition-all"
                          title="Save Image"
                        >
                          Save
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: LIVE CAMERA SCANNER & SIMULATION                   */}
          {/* ========================================================= */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              
              <div className="relative bg-stone-950 rounded-2xl border-2 border-dashed border-amber-500/50 p-6 flex flex-col items-center justify-center text-center overflow-hidden h-64">
                
                {/* Viewfinder Corners */}
                <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-amber-400 z-10"></div>
                <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-amber-400 z-10"></div>
                <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-amber-400 z-10"></div>
                <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-amber-400 z-10"></div>

                {/* Laser animation */}
                <div className="absolute inset-x-6 top-1/4 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_20px_#f59e0b] animate-bounce z-10"></div>

                {/* Video element if real camera active */}
                {cameraActive ? (
                  <video 
                    ref={videoRef} 
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay 
                    playsInline 
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-stone-300 z-10">
                    <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-1">
                      <Camera className="w-8 h-8 text-amber-400" />
                    </div>
                    <span className="text-sm font-semibold text-amber-200">
                      Camera Ready
                    </span>
                    <p className="text-xs text-stone-400 max-w-xs">
                      Point camera at table plaque or test scanning any table below
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={handleStartCamera}
                        className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-amber-600/40 text-amber-300 text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                      >
                        <Camera className="w-4 h-4" />
                        Turn On Device Camera
                      </button>
                    </div>

                    {cameraError && (
                      <p className="text-[11px] text-amber-400/90 mt-1 max-w-sm">
                        {cameraError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Scan Simulator for any table */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300 block mb-2">
                  Simulate QR Scan For Table:
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {activeTables.map((t) => (
                    <button
                      key={t.id || t.table_number}
                      onClick={() => handleSimulateScan(t.table_number)}
                      className="p-2 rounded-xl bg-stone-800 hover:bg-amber-600 hover:text-stone-950 border border-amber-600/30 text-stone-200 text-xs font-bold transition-all text-center flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <span>{t.table_number}</span>
                      <span className="text-[9px] opacity-75">{t.capacity}p</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-stone-950/80 border-t border-amber-600/20 flex items-center justify-between text-xs text-stone-400 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Table System Live</span>
          </div>
          <div className="flex items-center gap-2">
            <span>Currently Connected:</span>
            <span className="text-amber-300 font-bold font-royal">
              {currentTable || 'Table 04'}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
