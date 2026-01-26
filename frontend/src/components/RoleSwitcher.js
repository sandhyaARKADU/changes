import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import './RoleSwitcher.css';

function RoleSwitcher() {
    const { role, switchRole, logout, user } = useAuth();
    const [switching, setSwitching] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);

    const roles = [
        { value: 'buyer', label: 'Buyer', icon: '🛒' },
        { value: 'seller', label: 'Seller', icon: '🏪' },
        { value: 'admin', label: 'Admin', icon: '👑' }
    ];

    const handleRoleSwitch = async (newRole) => {
        if (newRole === role) {
            setShowDropdown(false);
            return;
        }

        setSwitching(true);
        const result = await switchRole(newRole);
        
        if (result.success) {
            setShowDropdown(false);
            window.location.reload();
        } else {
            alert('Failed to switch role: ' + result.error);
        }
        setSwitching(false);
    };

    const handleLogout = async () => {
        await logout();
        window.location.href = '/login';
    };

    const currentRole = roles.find(r => r.value === role) || roles[0];

    return (
        <div className="role-switcher">
            <div className="user-info">
                <span className="user-name">{user?.username}</span>
                <div className="role-dropdown">
                    <button 
                        className="role-button"
                        onClick={() => setShowDropdown(!showDropdown)}
                        disabled={switching}
                    >
                        <span className="role-icon">{currentRole.icon}</span>
                        <span className="role-label">{currentRole.label}</span>
                        <span className="dropdown-arrow">▼</span>
                    </button>
                    
                    {showDropdown && (
                        <div className="role-dropdown-menu">
                            {roles.map(roleOption => (
                                <button
                                    key={roleOption.value}
                                    className={`role-option ${role === roleOption.value ? 'active' : ''}`}
                                    onClick={() => handleRoleSwitch(roleOption.value)}
                                    disabled={switching}
                                >
                                    <span className="role-icon">{roleOption.icon}</span>
                                    <span className="role-label">{roleOption.label}</span>
                                    {role === roleOption.value && <span className="checkmark">✓</span>}
                                </button>
                            ))}
                            <hr className="dropdown-divider" />
                            <button 
                                className="logout-option"
                                onClick={handleLogout}
                            >
                                <span className="role-icon">🚪</span>
                                <span className="role-label">Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
            
            {switching && (
                <div className="switching-indicator">
                    <span>Switching role...</span>
                </div>
            )}
        </div>
    );
}

export default RoleSwitcher;