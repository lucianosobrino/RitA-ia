import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import Header from './Header';

// Mock components or hooks if necessary
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    authSession: null,
    licenseStatus: null,
    getLicensePlanStatus: () => 'free',
    buildLicenseCompactLabel: () => 'Free',
    isAiLockedByLicense: () => false,
    logout: vi.fn(),
  }),
}));

describe('Header Component', () => {
  const defaultProps = {
    isOffline: false,
    onSettingsClick: vi.fn(),
    shoppingListViewMode: 'list',
    setShoppingListViewMode: vi.fn(),
    hideBought: false,
    setHideBought: vi.fn(),
    toggleGlobalCollapse: vi.fn(),
    areAllCollapsed: false,
    setClearMode: vi.fn(),
    exportList: vi.fn(),
    requestAiToggle: vi.fn(),
    aiLockedByPlan: false,
    aiEnabled: true,
    showAuthMenu: false,
    setShowAuthMenu: vi.fn(),
    authMenuRef: { current: null },
    openLicenseStatusModal: vi.fn(),
    handleAuthLogout: vi.fn(),
    isListInteractionMode: true,
    helpDoc: null,
    openModalHelp: vi.fn(),
    openPresentationModal: vi.fn(),
    VERSIONE_CHEF_SPESA: '1.0.0',
    licenseCompactLabel: 'PRO',
    authSession: { user: { email: 'test@example.com' } },
    getLicensePlanStatus: vi.fn(),
    licenseStatus: {},
  };

  it('renders LiSA title', () => {
    render(<Header {...defaultProps} />);
    expect(screen.getByText('LiSA')).toBeDefined();
  });

  it('calls onSettingsClick when settings button is clicked', () => {
    render(<Header {...defaultProps} />);
    const settingsBtn = screen.getByTitle('Impostazioni');
    fireEvent.click(settingsBtn);
    expect(defaultProps.onSettingsClick).toHaveBeenCalled();
  });

  it('toggles view mode when list/check button is clicked', () => {
    render(<Header {...defaultProps} />);
    const toggleBtn = screen.getByTitle('Visualizzazione check');
    fireEvent.click(toggleBtn);
    expect(defaultProps.setShoppingListViewMode).toHaveBeenCalled();
  });

  it('shows trial badge when plan is trial', () => {
    const props = {
      ...defaultProps,
      getLicensePlanStatus: () => 'trial',
      licenseStatus: { planStatus: 'trial' }
    };
    render(<Header {...props} />);
    expect(screen.getByText('Trial')).toBeDefined();
  });
});
