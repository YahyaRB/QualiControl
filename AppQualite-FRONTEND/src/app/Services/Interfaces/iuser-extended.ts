import {Iuser} from "./iuser";

export interface IuserExtended extends Iuser {
  isEditingService?: boolean;
  selectedServiceId?: number;
  originalServiceId?: number;
}
