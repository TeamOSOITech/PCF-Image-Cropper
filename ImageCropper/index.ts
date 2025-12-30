import { IInputs, IOutputs } from "./generated/ManifestTypes";
import Cropper from "cropperjs";
import "cropperjs/dist/cropper.css";

export class ImageCropper1
    implements ComponentFramework.StandardControl<IInputs, IOutputs> {

    private container!: HTMLDivElement;
    private notifyOutputChanged!: () => void;

    private base64 = "";
    private mimeType = "";

    init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;
        this.container = container;

        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";

        input.onchange = (e: Event) => {
            const target = e.target as HTMLInputElement;
            const file = target.files?.[0];
            if (file) this.loadImage(file);
        };

        this.container.appendChild(input);
        const versionLabel = document.createElement("div");
        versionLabel.innerText = "ImageCropper v1.0.2";
        versionLabel.style.fontSize = "12px";
        versionLabel.style.opacity = "0.6";
        this.container.appendChild(versionLabel);
    }

    private loadImage(file: File): void {
        this.mimeType = file.type;

        const reader = new FileReader();
        reader.onload = () => {
            this.showCropper(reader.result as string);
        };
        reader.readAsDataURL(file);
    }

private showCropper(src: string): void {
    const modal = document.createElement("div");
    modal.className = "cropper-modal";

    const wrapper = document.createElement("div");
    wrapper.className = "cropper-container-wrapper";

    const img = document.createElement("img");
    img.src = src;

    const button = document.createElement("button");
    button.innerText = "Confirm Crop";

    wrapper.appendChild(img);
    modal.appendChild(wrapper);
    modal.appendChild(button);
    document.body.appendChild(modal);

    const cropper = new Cropper(img, {
        viewMode: 1,
        dragMode: "move",
        autoCropArea: 1,
        responsive: true,
        background: false,
        zoomable: true,
        scalable: false,
        rotatable: false
    });

    button.onclick = () => {
        const canvas = cropper.getCroppedCanvas({
            maxWidth: 1024,
            maxHeight: 1024,
            imageSmoothingEnabled: true,
            imageSmoothingQuality: "high"
        });

        const dataUrl = canvas.toDataURL(this.mimeType);
        this.base64 = dataUrl.split(",")[1];
        this.notifyOutputChanged();

        cropper.destroy();
        modal.remove();
    };
}



    getOutputs(): IOutputs {
        return {
            ImageBase64: this.base64,
            ImageMimeType: this.mimeType
        };
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    updateView(): void { }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    destroy(): void { }
}
