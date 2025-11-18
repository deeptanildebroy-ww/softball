import { Regex } from '@/constants';
import * as Yup from 'yup';

export const changePasswordValidationSchema = Yup.object().shape({
  currentPassword: Yup.string()
    .required('Current password is required')
    .min(6, 'Password must be at least 6 characters'),
  newPassword: Yup.string()
    .required('New password is required')
    .min(6, 'Password must be at least 6 characters')
    .matches( Regex.PASSWORD_REGEX,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    )
    .test(
      'not-same-as-current',
      'New password must be different from current password',
      function(value) {
        return value !== this.parent.currentPassword;
      }
    ),
  confirmPassword: Yup.string()
    .required('Please confirm your password')
    .oneOf([Yup.ref('newPassword')], 'Passwords must match'),
});