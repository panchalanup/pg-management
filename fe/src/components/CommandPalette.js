import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { 
  Home, 
  Building2, 
  Users, 
  DoorClosed, 
  UserPlus,
  Settings,
  User,
  LayoutDashboard,
  Plus,
  Search,
  Moon,
  Sun
} from 'lucide-react';
import './CommandPalette.css';

const CommandPalette = ({ open, setOpen }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  useEffect(() => {
    const down = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [setOpen]);

  const runCommand = (command) => {
    setOpen(false);
    command();
  };

  const commands = [
    {
      group: 'Navigation',
      items: [
        {
          icon: <LayoutDashboard size={18} />,
          label: 'Dashboard',
          shortcut: '⌘D',
          action: () => navigate('/dashboard'),
        },
        {
          icon: <Building2 size={18} />,
          label: 'Properties',
          shortcut: '⌘P',
          action: () => navigate('/properties'),
        },
        {
          icon: <DoorClosed size={18} />,
          label: 'Rooms',
          shortcut: '⌘R',
          action: () => navigate('/rooms'),
        },
        {
          icon: <Users size={18} />,
          label: 'Tenants',
          shortcut: '⌘T',
          action: () => navigate('/tenants'),
        },
        {
          icon: <UserPlus size={18} />,
          label: 'Users',
          action: () => navigate('/users'),
        },
      ],
    },
    {
      group: 'Actions',
      items: [
        {
          icon: <Plus size={18} />,
          label: 'Add Property',
          action: () => navigate('/properties'),
        },
        {
          icon: <Plus size={18} />,
          label: 'Add Room',
          action: () => navigate('/rooms'),
        },
        {
          icon: <Plus size={18} />,
          label: 'Add Tenant',
          action: () => navigate('/tenants'),
        },
      ],
    },
    {
      group: 'Settings',
      items: [
        {
          icon: <User size={18} />,
          label: 'Profile Settings',
          action: () => navigate('/profile'),
        },
        {
          icon: <Settings size={18} />,
          label: 'Organization Settings',
          action: () => navigate('/settings/organization'),
        },
      ],
    },
  ];

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command Menu"
      className="command-palette"
    >
      <div className="command-palette-backdrop" onClick={() => setOpen(false)} />
      <div className="command-palette-container">
        <div className="command-search-wrapper">
          <Search size={18} className="command-search-icon" />
          <Command.Input
            placeholder="Type a command or search..."
            value={search}
            onValueChange={setSearch}
            className="command-input"
          />
          <kbd className="command-kbd">ESC</kbd>
        </div>

        <Command.List className="command-list">
          <Command.Empty className="command-empty">
            No results found.
          </Command.Empty>

          {commands.map((group) => (
            <Command.Group key={group.group} heading={group.group} className="command-group">
              {group.items.map((item) => (
                <Command.Item
                  key={item.label}
                  onSelect={() => runCommand(item.action)}
                  className="command-item"
                >
                  <span className="command-item-icon">{item.icon}</span>
                  <span className="command-item-label">{item.label}</span>
                  {item.shortcut && (
                    <kbd className="command-item-shortcut">{item.shortcut}</kbd>
                  )}
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>

        <div className="command-footer">
          <div className="command-footer-left">
            <kbd>↑↓</kbd> to navigate
            <kbd>↵</kbd> to select
            <kbd>ESC</kbd> to close
          </div>
        </div>
      </div>
    </Command.Dialog>
  );
};

export default CommandPalette;
