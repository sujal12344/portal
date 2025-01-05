// eslint-disable-next-line @typescript-eslint/no-explicit-any
const DeviceOrientation: any = window.DeviceOrientationEvent;

export const requestDeviceOrientation = async (): Promise<void> => {
    if (DeviceOrientation && DeviceOrientation.requestPermission) {
        await DeviceOrientation.requestPermission();
    }
};
