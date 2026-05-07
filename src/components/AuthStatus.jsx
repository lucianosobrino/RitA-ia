
import React from 'react';
import { useAuth, getLicensePlanStatus, buildLicenseCompactLabel } from '../hooks/useAuth';

export const AuthStatus = () => {
  const { 
    authSession, 
    licenseStatus, 
    logout, 
    fetchLicenseStatus,
    licenseStatusLoading 
  } = useAuth();

  if (!authSession) {
    return (
      <div className="p-4 bg-slate-100 rounded-lg text-center">
        <p className="text-slate-600">Non sei autenticato</p>
      </div>
    );
  }

  const plan = getLicensePlanStatus(licenseStatus);
  const compactLabel = buildLicenseCompactLabel(licenseStatus);

  return (
    <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-bold text-slate-800">{authSession.user?.email}</h3>
          <div className="flex gap-2 items-center">
            <span className={`text-xs px-2 py-0.5 rounded-full font-black uppercase ${
              plan === 'active' ? 'bg-emerald-100 text-emerald-700' : 
              plan === 'trial' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
            }`}>
              Piano: {plan}
            </span>
            {compactLabel && (
              <span className="text-[10px] text-amber-600 font-bold">{compactLabel}</span>
            )}
          </div>
        </div>
        <button 
          onClick={logout}
          className="text-xs text-red-600 font-bold hover:underline"
        >
          Logout
        </button>
      </div>

      <button 
        onClick={fetchLicenseStatus}
        disabled={licenseStatusLoading}
        className="w-full py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-bold hover:bg-blue-100 transition disabled:opacity-50"
      >
        {licenseStatusLoading ? 'Aggiornamento...' : 'Aggiorna Stato Piano'}
      </button>
    </div>
  );
};
