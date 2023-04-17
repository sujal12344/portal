import { isDevEnv } from '../../utils';
import NullGestureDetectionService from './NullGestureDetectionService';
import DetectionService from './DetectionService';

const detectionService = !isDevEnv() ? new DetectionService() : new NullGestureDetectionService();

export default detectionService;
