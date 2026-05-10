import Swal from 'sweetalert2';

// Typage des paramètres
type AlertIcon = 'success' | 'error' | 'warning' | 'info' | 'question';

const ShowAlert = (
    title: string,
    text: string,
    icon: AlertIcon,
    reloadOnConfirm: boolean = false // Nouveau paramètre optionnel
): Promise<any> => {
    return Swal.fire({
        title: title,
        text: text,
        icon: icon,
        customClass: {
            container: 'swal-high-z-index',
            popup: 'swal-popup-z80',
            confirmButton: 'swal-confirm-btn',
        },
        confirmButtonColor: '#10b981',
        didOpen: () => {
            const container = document.querySelector('.swal2-container') as HTMLElement;
            if (container) {
                container.style.zIndex = '99999';
            }
        }
    }).then((result) => {
        if (result.isConfirmed && reloadOnConfirm) { // Recharger seulement si reloadOnConfirm est true
            window.location.reload();
        }
    });
};

export default ShowAlert;