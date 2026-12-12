'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n/context';
import { LanguageSwitcher } from '@/components/layout/language-switcher';

type Tab = 'admin' | 'master';

export default function AdminLoginPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('admin');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(form.entries()),
          intent: tab,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          (data as { error?: string }).error ?? t('admin.login.error'),
        );
        return;
      }
      if (tab === 'master' && !(data as { isMaster?: boolean }).isMaster) {
        setError(t('admin.login.notMaster'));
        return;
      }
      router.push(tab === 'master' && (data as { isMaster?: boolean }).isMaster ? '/admin/master' : '/admin');
      router.refresh();
    } catch {
      setError(t('admin.login.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="admin-shell"
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '16px 0',
        }}
      >
        <LanguageSwitcher />
      </div>

      <form className="admin-login" onSubmit={submit}>
        <p className="eyebrow">{t('admin.login.eyebrow')}</p>
        <h1 style={{ fontSize: '2.6rem' }}>{t('admin.login.heading')}</h1>
        <p className="form-note">{t('admin.login.subtitle')}</p>

        <div
          className="login-tabs"
          role="tablist"
          aria-label={t('admin.login.tabs.label')}
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'admin'}
            className={'login-tab' + (tab === 'admin' ? ' is-active' : '')}
            onClick={() => {
              setTab('admin');
              setError('');
            }}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            {t('admin.login.tabs.admin')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'master'}
            className={'login-tab' + (tab === 'master' ? ' is-active' : '')}
            onClick={() => {
              setTab('master');
              setError('');
            }}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            {t('admin.login.tabs.master')}
          </button>
        </div>

        {tab === 'master' && (
          <p className="form-note login-tab-note">
            {t('admin.login.tabs.masterNote')}
          </p>
        )}

        <div className="field" style={{ marginTop: '1rem' }}>
          <label htmlFor="email">{t('admin.login.email')}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
          />
        </div>

        <div className="field" style={{ marginTop: '1rem' }}>
          <label htmlFor="password">{t('admin.login.password')}</label>
          <div className="password-field">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword
                  ? t('admin.login.hidePassword')
                  : t('admin.login.showPassword')
              }
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          className="button"
          style={{ marginTop: '1.2rem' }}
          disabled={busy}
        >
          {busy ? t('admin.login.signingIn') : t('admin.login.signIn')}
        </button>

        <p style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <Link
            href="/admin/request-access"
            style={{ color: '#1428A0', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}
          >
            {t('admin.login.requestAccess')}
          </Link>
        </p>
      </form>
    </div>
  );
}