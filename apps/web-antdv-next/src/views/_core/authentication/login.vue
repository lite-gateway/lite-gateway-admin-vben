<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { BasicOption } from '@vben/types';

import { computed, markRaw, ref } from 'vue';

import { AuthenticationLogin, SliderCaptcha, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useAuthStore } from '@/store';

defineOptions({ name: 'Login' });

const authStore = useAuthStore();

// 是否需要验证码（可根据后端配置动态设置）
const needCaptcha = ref(false);

const MOCK_USER_OPTIONS: BasicOption[] = [
  {
    label: 'Admin',
    value: 'admin',
  },
  {
    label: 'Super',
    value: 'vben',
  },
  {
    label: 'User',
    value: 'jack',
  },
];

const formSchema = computed((): VbenFormSchema[] => {
  const schema: VbenFormSchema[] = [
    {
      component: 'VbenSelect',
      componentProps: {
        options: MOCK_USER_OPTIONS,
        placeholder: '请快速选择账户',
        allowClear: true,
      },
      defaultValue: 'admin',
      fieldName: 'selectAccount',
      label: 'admin',
      rules: z.string().optional(),
    },
    {
      component: 'VbenInput',
      componentProps: {
        placeholder: $t('authentication.usernameTip'),
        autocomplete: 'username',
      },
      dependencies: {
        trigger(values, form) {
          // 如果没有选择账号，默认选择第一个（Admin）
          if (!values.selectAccount) {
            const defaultUser = MOCK_USER_OPTIONS[0]!;
            form.setValues({
              password: '123456',
              selectAccount: defaultUser.value,
              username: defaultUser.value,
            });
            return;
          }
          // 原有逻辑：根据选择的账号填充表单
          if (values.selectAccount) {
            const findUser = MOCK_USER_OPTIONS.find(
              (item) => item.value === values.selectAccount,
            );
            if (findUser) {
              form.setValues({
                password: '123456',
                username: findUser.value,
              });
            }
          }
        },
        triggerFields: ['selectAccount'],
      },
      fieldName: 'username',
      label: $t('authentication.username'),
      rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('authentication.password'),
        autocomplete: 'current-password',
      },
      fieldName: 'password',
      label: $t('authentication.password'),
      rules: z.string().min(1, { message: $t('authentication.passwordTip') }),
    },
  ];

  // 如果需要验证码，添加验证码字段（根据API文档，验证码是可选的）
  if (needCaptcha.value) {
    schema.push({
      component: markRaw(SliderCaptcha),
      fieldName: 'captcha',
      rules: z.boolean().optional(),
    });
  }

  return schema;
});
</script>

<template>
  <AuthenticationLogin
    :form-schema="formSchema"
    :loading="authStore.loginLoading"
    :show-remember-me="false"
    @submit="authStore.authLogin"
  />
</template>
