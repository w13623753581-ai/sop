import React from 'react';
import { Formik, Form, FormikProps, FormikHelpers } from 'formik';
import { Modal, Button, FormProps, Form as AntForm } from 'antd';
import * as Yup from 'yup';

// 基础表单属性接口
export interface BaseFormProps<T> {
  isOpen: boolean;
  onClose: () => void;
  initialValues: Partial<T>;
  onSubmit: (values: T) => void;
  validationSchema: Yup.Schema<T>;
  title: string;
  width?: number | string;
  formProps?: FormProps;
  children: (formik: FormikProps<T>) => React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * 财务表单基础组件
 * 封装了 Modal 和 Formik 的公共逻辑，集成 Ant Design 表单
 */
export const BaseForm = <T extends Record<string, any>>({ 
  isOpen, 
  onClose, 
  initialValues, 
  onSubmit, 
  validationSchema, 
  title, 
  width = 800, 
  formProps, 
  children, 
  footer
}: BaseFormProps<T>) => {
  // 使用 Ant Design Form 实例
  const [form] = AntForm.useForm<T>();
  
  // 处理 Formik 提交
  const handleSubmit = (values: T, helpers: FormikHelpers<T>) => {
    onSubmit(values);
    helpers.setSubmitting(false);
  };
  
  return (
    <Modal
      title={title}
      open={isOpen}
      onCancel={onClose}
      footer={footer || null}
      width={width}
      destroyOnClose
    >
      <Formik
        initialValues={initialValues as T}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {(formik) => (
          <AntForm 
            {...formProps} 
            form={form}
            layout="vertical"
            onFinish={formik.handleSubmit}
          >
            {children(formik)}
            
            {/* 默认的提交和取消按钮 */}
            {!footer && (
              <AntForm.Item wrapperCol={{ offset: 0 }}>
                <div className="flex gap-2 justify-end">
                  <Button 
                    type="default" 
                    onClick={onClose}
                    disabled={formik.isSubmitting}
                  >
                    取消
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    loading={formik.isSubmitting}
                  >
                    保存
                  </Button>
                </div>
              </AntForm.Item>
            )}
          </AntForm>
        )}
      </Formik>
    </Modal>
  );
};

/**
 * 表单字段的基础样式类名
 */
export const formFieldClasses = {
  container: 'mb-4',
  label: 'block text-sm font-medium text-gray-700 mb-1',
  input: (hasError: boolean) => `w-full p-2 border ${hasError ? 'border-red-500' : 'border-gray-300'} rounded`,
  error: 'text-red-500 text-sm mt-1'
};
