import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.myform.app',
  appName: 'cms-ionic',
  webDir: 'www',
  server: {
     url: "http://localhost:8100",
     allowNavigation: ["http://localhost:3000"],
     hostname: "localhost"
  }
};

export default config;
