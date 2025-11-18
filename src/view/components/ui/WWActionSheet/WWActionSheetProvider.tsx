import React, { createContext, useContext, useRef, ReactNode } from 'react';
import WWActionSheet, { WWActionSheetRef, WWActionSheetProps } from '.';

// Types
interface SheetDefinition extends WWActionSheetProps {
  id: string;
}

interface WWActionSheetContextValue {
  show: (sheetId: string, payload?: any) => void;
  hide: (sheetId: string) => void;
  registerSheet: (sheet: SheetDefinition) => void;
  unregisterSheet: (sheetId: string) => void;
}

// Context
const WWActionSheetContext = createContext<WWActionSheetContextValue | undefined>(
  undefined
);

// Provider Props
interface WWActionSheetProviderProps {
  children: ReactNode;
  sheets?: { [key: string]: React.ComponentType<any> };
}

// Provider Component
export const WWActionSheetProvider: React.FC<WWActionSheetProviderProps> = ({
  children,
  sheets = {},
}) => {
  const sheetRefs = useRef<{ [key: string]: WWActionSheetRef | null }>({});
  const registeredSheets = useRef<{ [key: string]: SheetDefinition }>({});
  const sheetPayloads = useRef<{ [key: string]: any }>({});

  const show = (sheetId: string, payload?: any) => {
    if (payload) {
      sheetPayloads.current[sheetId] = payload;
    }
    sheetRefs.current[sheetId]?.show();
  };

  const hide = (sheetId: string) => {
    sheetRefs.current[sheetId]?.hide();
    delete sheetPayloads.current[sheetId];
  };

  const registerSheet = (sheet: SheetDefinition) => {
    registeredSheets.current[sheet.id] = sheet;
  };

  const unregisterSheet = (sheetId: string) => {
    delete registeredSheets.current[sheetId];
    delete sheetRefs.current[sheetId];
  };

  const contextValue: WWActionSheetContextValue = {
    show,
    hide,
    registerSheet,
    unregisterSheet,
  };

  return (
    <WWActionSheetContext.Provider value={contextValue}>
      {children}
      {Object.entries(sheets).map(([sheetId, SheetComponent]) => (
        <WWActionSheet
          key={sheetId}
          id={sheetId}
          ref={(ref) => {
            if (ref) {
              sheetRefs.current[sheetId] = ref;
            }
          }}
        >
          <SheetComponent payload={sheetPayloads.current[sheetId]} />
        </WWActionSheet>
      ))}
    </WWActionSheetContext.Provider>
  );
};

// Hook
export const useWWActionSheet = (sheetId?: string) => {
  const context = useContext(WWActionSheetContext);
  
  if (!context) {
    throw new Error('useWWActionSheet must be used within WWActionSheetProvider');
  }

  if (sheetId) {
    return {
      show: (payload?: any) => context.show(sheetId, payload),
      hide: () => context.hide(sheetId),
    };
  }

  return context;
};

export default WWActionSheetProvider;