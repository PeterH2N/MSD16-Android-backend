
export interface IBackendResponse {
    success: boolean,
    message: string,
    data: any,
}

export class BackendResponse implements IBackendResponse {
    data: any;
    message: string;
    success: boolean;

    constructor(data: any, successMessage: string = "", errorMessage: string = "") {
        this.data = data
        if (data == null) {
            this.message = errorMessage;
            this.success = false;
        } else {
            this.message = successMessage;
            this.success = true;
        }
    }
}