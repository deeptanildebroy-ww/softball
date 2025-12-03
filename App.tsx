import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainers } from './src/navigation/NavigationContainers';
import { SoftballProvider } from './src/contextapi/SoftballContext';
import { GameLogProvider } from './src/contextapi/GameLogContext';
import { SoftballMockProvider } from './src/contextapi/SoftballMockContext';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/utils/toastConfig';



function App(): React.JSX.Element {
  return (
    <GameLogProvider>
      <SoftballProvider>
        <SoftballMockProvider>
          <GestureHandlerRootView>
            <NavigationContainers />
            <Toast config={toastConfig} />
          </GestureHandlerRootView>
        </SoftballMockProvider>
      </SoftballProvider>
    </GameLogProvider>

  );
}

export default App;
