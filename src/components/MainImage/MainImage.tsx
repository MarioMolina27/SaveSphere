import "./MainImage.css";

interface Props {
    imageUrl?: string;
}

export function MainImage({ imageUrl }: Props) {
    return (
        <img
            src={imageUrl || "/placeholder_img.webp"}
            alt="Game cover"
            className="w-full h-full object-cover block"
            onError={(e) => {
                e.currentTarget.src = "/placeholder_img.webp";
            }}
        />
    );
}