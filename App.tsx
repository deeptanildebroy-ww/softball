import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainers } from './src/navigation/NavigationContainers';
import { SoftballProvider } from './src/contextapi/SoftballContext';
import { GameLogProvider } from './src/contextapi/GameLogContext';
import { SoftballMockProvider } from './src/contextapi/SoftballMockContext';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/utils/toastConfig';
import { SafeAreaProvider } from 'react-native-safe-area-context';



function App(): React.JSX.Element {
  return (
    <GameLogProvider>
      <SoftballProvider>
        <SoftballMockProvider>
          <GestureHandlerRootView>
            <SafeAreaProvider>
              <NavigationContainers />
              <Toast config={toastConfig} />
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </SoftballMockProvider>
      </SoftballProvider>
    </GameLogProvider>

  );
}

export default App;
