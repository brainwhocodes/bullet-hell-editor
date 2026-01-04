import React, { useState, CSSProperties } from 'react';

interface ValidationMessage {
  type: 'error' | 'warning';
  message: string;
  field?: string;
}

interface ValidationFeedbackProps {
  messages: ValidationMessage[];
  title?: string;
  defaultExpanded?: boolean;
}

const colors = {
  error: '#f38ba8',
  warning: '#f9e2af',
  background: '#313244',
  border: '#45475a',
  text: '#cdd6f4',
};

const icons = {
  error: '\u2717',
  warning: '\u26A0',
  collapsed: '\u25B8',
  expanded: '\u25BE',
};

export const ValidationFeedback: React.FC<ValidationFeedbackProps> = ({
  messages,
  title = 'Validation Issues',
  defaultExpanded = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  if (messages.length === 0) {
    return null;
  }

  const errorCount = messages.filter((m) => m.type === 'error').length;
  const warningCount = messages.filter((m) => m.type === 'warning').length;

  const containerStyle: CSSProperties = {
    backgroundColor: colors.background,
    border: `1px solid ${colors.border}`,
    borderRadius: '6px',
    overflow: 'hidden',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '14px',
  };

  const headerStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    cursor: 'pointer',
    userSelect: 'none',
    backgroundColor: 'transparent',
    border: 'none',
    width: '100%',
    color: colors.text,
    textAlign: 'left',
  };

  const titleContainerStyle: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const expandIconStyle: CSSProperties = {
    fontSize: '12px',
    color: colors.text,
  };

  const titleTextStyle: CSSProperties = {
    fontWeight: 500,
    color: colors.text,
  };

  const badgeContainerStyle: CSSProperties = {
    display: 'flex',
    gap: '6px',
  };

  const getBadgeStyle = (type: 'error' | 'warning'): CSSProperties => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: 500,
    backgroundColor: type === 'error' ? `${colors.error}20` : `${colors.warning}20`,
    color: type === 'error' ? colors.error : colors.warning,
  });

  const listStyle: CSSProperties = {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    borderTop: `1px solid ${colors.border}`,
  };

  const getMessageStyle = (type: 'error' | 'warning'): CSSProperties => ({
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    padding: '8px 12px',
    borderBottom: `1px solid ${colors.border}`,
    color: colors.text,
  });

  const getIconStyle = (type: 'error' | 'warning'): CSSProperties => ({
    flexShrink: 0,
    color: type === 'error' ? colors.error : colors.warning,
    fontSize: '14px',
    lineHeight: '20px',
  });

  const messageTextStyle: CSSProperties = {
    flex: 1,
    lineHeight: '20px',
  };

  const fieldStyle: CSSProperties = {
    fontWeight: 600,
    marginRight: '4px',
  };

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div data-testid="validation-feedback" style={containerStyle}>
      <button
        data-testid="validation-toggle"
        style={headerStyle}
        onClick={handleToggle}
        aria-expanded={isExpanded}
      >
        <div style={titleContainerStyle}>
          <span style={expandIconStyle}>
            {isExpanded ? icons.expanded : icons.collapsed}
          </span>
          <span style={titleTextStyle}>{title}</span>
        </div>
        <div style={badgeContainerStyle} data-testid="validation-count">
          {errorCount > 0 && (
            <span style={getBadgeStyle('error')}>
              {icons.error} {errorCount}
            </span>
          )}
          {warningCount > 0 && (
            <span style={getBadgeStyle('warning')}>
              {icons.warning} {warningCount}
            </span>
          )}
        </div>
      </button>
      {isExpanded && (
        <ul style={listStyle}>
          {messages.map((msg, index) => (
            <li
              key={index}
              data-testid="validation-message"
              style={getMessageStyle(msg.type)}
            >
              <span style={getIconStyle(msg.type)}>
                {msg.type === 'error' ? icons.error : icons.warning}
              </span>
              <span style={messageTextStyle}>
                {msg.field && <span style={fieldStyle}>{msg.field}:</span>}
                {msg.message}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export type { ValidationMessage, ValidationFeedbackProps };
