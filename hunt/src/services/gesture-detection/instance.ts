import { isDevEnv } from '../../utils';
import DetectionService from './DetectionService';
import NullGestureDetectionService from './NullGestureDetectionService';

const detectionService = !isDevEnv() ? new DetectionService() : new NullGestureDetectionService();

export default detectionService;
