// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DeviceOrientation: any = window.DeviceOrientationEvent;

// eslint-disable-next-line import/prefer-default-export
export const requestDeviceOrientation = async (): Promise<void> => {
    if (DeviceOrientation && DeviceOrientation.requestPermission) {
        await DeviceOrientation.requestPermission();
    }
};
